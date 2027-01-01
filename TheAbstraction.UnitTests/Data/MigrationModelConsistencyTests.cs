using Microsoft.EntityFrameworkCore;
using TheAbstraction.Infrastructure.Data;
using Xunit;

namespace TheAbstraction.UnitTests.Data;

public class MigrationModelConsistencyTests
{
    [Fact]
    public void ApplicationDbContext_HasNoPendingModelChanges()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite("Data Source=:memory:", b => b.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName))
            .Options;

        using var db = new ApplicationDbContext(options);

        Assert.False(db.Database.HasPendingModelChanges());
    }
}
