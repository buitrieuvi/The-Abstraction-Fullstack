using Microsoft.AspNetCore.Identity;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;
using TheAbstraction.Application.Commands.User;
using TheAbstraction.Application.Common.Exceptions;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Application.DTOs.Media;
using TheAbstraction.Domain.Entities;
using TheAbstraction.Infrastructure.Data;
using TheAbstraction.Infrastructure.Identity;
using TheAbstraction.Infrastructure.Services;
using TheAbstraction.Infrastructure.Services.User;
using Xunit;

namespace TheAbstraction.UnitTests.Services;

public class StoredImagesTests : IDisposable
{
    private static readonly byte[] ValidPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00];
    private readonly SqliteConnection _connection;
    private readonly ApplicationDbContext _context;
    private readonly string _tempRoot = Path.Combine(Path.GetTempPath(), $"the-abstraction-media-{Guid.NewGuid():N}");
    private readonly LocalFileStorageService _storage;

    public StoredImagesTests()
    {
        _connection = new SqliteConnection("Data Source=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite(_connection, b => b.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName))
            .Options;
        _context = new ApplicationDbContext(options);
        _context.Database.Migrate();

        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Storage:RootPath"] = _tempRoot })
            .Build();
        _storage = new LocalFileStorageService(config);
    }

    [Fact]
    public async Task UserProfile_UploadPreserveAndDeleteAvatar_WorksAndClearsDiskFile()
    {
        var user = new ApplicationUser { Id = "u-1", UserName = "alice", Email = "alice@example.com", FullName = "Alice" };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var store = new Mock<IUserStore<ApplicationUser>>();
        var userManager = new Mock<UserManager<ApplicationUser>>(store.Object, null!, null!, null!, null!, null!, null!, null!, null!);
        userManager.Setup(m => m.FindByIdAsync("u-1")).ReturnsAsync(user);

        var service = new UserProfileService(_context, userManager.Object, _storage);

        var uploaded = await service.UploadImageAsync("u-1", "avatar", new ImageUpload("avatar.png", "image/png", ValidPng), CancellationToken.None);
        Assert.NotNull(uploaded.AvatarImageId);
        Assert.Contains("/api/v1/users/u-1/profile/avatar?v=", uploaded.AvatarUrl);

        var stored = await service.GetImageAsync("u-1", "avatar", CancellationToken.None);
        Assert.NotNull(stored);
        Assert.Equal(ValidPng, stored.Data);

        var updated = await service.UpsertAsync(new UpsertUserProfileCommand
        {
            UserId = "u-1",
            Bio = "Hello",
            AvatarUrl = uploaded.AvatarUrl
        }, CancellationToken.None);
        Assert.Equal(uploaded.AvatarImageId, updated.AvatarImageId);

        var deleted = await service.DeleteImageAsync("u-1", "avatar", CancellationToken.None);
        Assert.Null(deleted.AvatarImageId);
        Assert.Null(deleted.AvatarUrl);
        Assert.Null(await service.GetImageAsync("u-1", "avatar", CancellationToken.None));
    }

    [Fact]
    public async Task Product_AddGetDeleteImages_AndRejectsInvalidBytes()
    {
        var user = new ApplicationUser { Id = "u-2", UserName = "bob", Email = "bob@example.com", FullName = "Bob" };
        var category = new Category { Id = "c-1", Name = "Books" };
        _context.Users.Add(user);
        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        var service = new ProductService(_context, _storage);
        var product = await service.CreateAsync(new ProductWriteRequest
        {
            OwnerId = "u-2",
            Name = "Book",
            CategoryId = "c-1",
            Variants = [new ProductVariantWriteRequest { Sku = "SKU-1", Price = 10000, Stock = 1 }]
        }, CancellationToken.None);

        await Assert.ThrowsAsync<BadRequestException>(() =>
            service.AddImagesAsync(product.Id, "u-2", [new ImageUpload("bad.png", "image/png", [1, 2, 3])], CancellationToken.None));

        var withImage = await service.AddImagesAsync(product.Id, "u-2", [new ImageUpload("cover.png", "image/png", ValidPng)], CancellationToken.None);
        var imageId = Assert.Single(withImage.ImageIds);

        var content = await service.GetImageAsync(product.Id, imageId, CancellationToken.None);
        Assert.NotNull(content);
        Assert.Equal(ValidPng, content.Data);

        Assert.True(await service.DeleteAsync(product.Id, "u-2", CancellationToken.None));
        Assert.Null(await service.GetImageAsync(product.Id, imageId, CancellationToken.None));
    }

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
        if (Directory.Exists(_tempRoot))
            Directory.Delete(_tempRoot, recursive: true);
    }
}
