using Microsoft.Extensions.Configuration;
using TheAbstraction.Infrastructure.Services;
using Xunit;

namespace TheAbstraction.UnitTests.Services;

public class LocalFileStorageServiceTests : IDisposable
{
    private readonly string _tempRoot = Path.Combine(Path.GetTempPath(), $"the-abstraction-storage-{Guid.NewGuid():N}");
    private readonly LocalFileStorageService _service;

    public LocalFileStorageServiceTests()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Storage:RootPath"] = _tempRoot })
            .Build();
        _service = new LocalFileStorageService(config);
    }

    [Fact]
    public async Task SaveReadDelete_RoundTripsImageBytes()
    {
        var data = new byte[] { 1, 2, 3, 4 };
        var path = await _service.SavePostImageAsync("post-1", "img-1", "photo.png", data, CancellationToken.None);

        Assert.Equal("social/post-1/img-1.png", path);
        Assert.Equal(data, await _service.ReadAsync(path, CancellationToken.None));

        await _service.DeletePostDirectoryAsync("post-1", CancellationToken.None);
        Assert.Null(await _service.ReadAsync(path, CancellationToken.None));
    }

    [Fact]
    public async Task ReadAsync_RejectsPathTraversal()
    {
        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            _service.ReadAsync("../../secret.txt", CancellationToken.None));
    }

    public void Dispose()
    {
        if (Directory.Exists(_tempRoot))
            Directory.Delete(_tempRoot, recursive: true);
    }
}
