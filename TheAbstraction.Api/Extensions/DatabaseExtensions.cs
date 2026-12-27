using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using TheAbstraction.Domain.Entities;
using TheAbstraction.Infrastructure.Data;
using TheAbstraction.Infrastructure.Identity;

namespace TheAbstraction.Api.Extensions;

public static class DatabaseExtensions
{
    private static readonly string[] Roles = ["user", "admin"];

    private static readonly string[] Categories =
        ["Electronics", "Fashion", "Home", "Sports", "Books", "Beauty", "Toys", "Office", "Food", "Accessories"];

    public static async Task InitializeDatabaseAsync(this WebApplication app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var services = scope.ServiceProvider;
        var db = services.GetRequiredService<ApplicationDbContext>();

        // Production: chạy migration ở bước triển khai, không chạy lúc khởi động.
        if (app.Environment.IsDevelopment())
            await db.Database.MigrateAsync();

        await SeedRolesAsync(services.GetRequiredService<RoleManager<IdentityRole>>());
        await SeedAdminAsync(services.GetRequiredService<UserManager<ApplicationUser>>(), app.Configuration);

        if (!await db.Categories.AnyAsync())
        {
            db.Categories.AddRange(Categories.Select(name => new Category { Name = name }));
            await db.SaveChangesAsync();
        }
    }

    private static async Task SeedRolesAsync(RoleManager<IdentityRole> roles)
    {
        foreach (var name in Roles)
        {
            if (!await roles.RoleExistsAsync(name))
                EnsureSucceeded(await roles.CreateAsync(new IdentityRole(name)), $"create role '{name}'");
        }
    }

    private static async Task SeedAdminAsync(UserManager<ApplicationUser> users, IConfiguration configuration)
    {
        var email = configuration["AdminBootstrap:Email"];
        var userName = configuration["AdminBootstrap:UserName"];
        var password = configuration["AdminBootstrap:Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(userName) || string.IsNullOrWhiteSpace(password))
            return;

        var admin = await users.FindByEmailAsync(email);
        if (admin is null)
        {
            admin = new ApplicationUser { Email = email, UserName = userName, FullName = "Administrator", EmailConfirmed = true };
            EnsureSucceeded(await users.CreateAsync(admin, password), "create the bootstrap administrator");
        }

        if (!await users.IsInRoleAsync(admin, "admin"))
            EnsureSucceeded(await users.AddToRoleAsync(admin, "admin"), "grant the admin role");
    }

    private static void EnsureSucceeded(IdentityResult result, string action)
    {
        if (!result.Succeeded)
            throw new InvalidOperationException($"Unable to {action}: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }
}
