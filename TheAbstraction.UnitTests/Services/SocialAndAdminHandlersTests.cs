using System.Text.Json;
using Moq;
using TheAbstraction.Application.Commands.AdminDatabase;
using TheAbstraction.Application.Commands.Social;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Application.DTOs.Social;
using TheAbstraction.Application.Queries.AdminDatabase;
using TheAbstraction.Application.Queries.Social;
using Xunit;

namespace TheAbstraction.UnitTests.Services;

public class SocialAndAdminHandlersTests
{
    [Fact]
    public async Task GetSocialFeed_DelegatesToSocialService()
    {
        var service = new Mock<ISocialService>();
        IReadOnlyList<SocialPostDto> expected = [new("p1", "u1", "hi", "title", DateTime.UtcNow, 1, 0, [], true)];
        service.Setup(s => s.GetFeedAsync("u1", 1, 20, It.IsAny<CancellationToken>())).ReturnsAsync(expected);

        var handler = new GetSocialFeedQueryHandler(service.Object);
        var result = await handler.Handle(new GetSocialFeedQuery("u1", 1, 20), CancellationToken.None);

        Assert.Equal(expected, result);
        service.VerifyAll();
    }

    [Fact]
    public async Task SendSocialMessage_DelegatesToSocialService()
    {
        var service = new Mock<ISocialService>();
        var expected = new SocialMessageDto("m1", "u1", "u2", "hello", DateTime.UtcNow, null);
        service.Setup(s => s.SendMessageAsync("u1", "u2", "hello", It.IsAny<CancellationToken>())).ReturnsAsync(expected);

        var handler = new SendSocialMessageCommandHandler(service.Object);
        var result = await handler.Handle(new SendSocialMessageCommand("u1", "u2", "hello"), CancellationToken.None);

        Assert.Equal(expected, result);
        service.VerifyAll();
    }

    [Fact]
    public async Task GetAdminDatabaseTables_DelegatesToAdminDatabaseService()
    {
        var service = new Mock<IAdminDatabaseService>();
        IReadOnlyList<AdminTableSummaryDto> expected = [new("Categories", 10, ["Name"])];
        service.Setup(s => s.GetTablesAsync(It.IsAny<CancellationToken>())).ReturnsAsync(expected);

        var handler = new GetAdminDatabaseTablesQueryHandler(service.Object);
        var result = await handler.Handle(new GetAdminDatabaseTablesQuery(), CancellationToken.None);

        Assert.Equal(expected, result);
        service.VerifyAll();
    }

    [Fact]
    public async Task CreateAdminDatabaseRow_DelegatesToAdminDatabaseService()
    {
        var service = new Mock<IAdminDatabaseService>();
        var values = new Dictionary<string, JsonElement>
        {
            ["Name"] = JsonDocument.Parse("\"Books\"").RootElement.Clone()
        };
        service.Setup(s => s.CreateRowAsync("Categories", values, It.IsAny<CancellationToken>())).ReturnsAsync("row-1");

        var handler = new CreateAdminDatabaseRowCommandHandler(service.Object);
        var result = await handler.Handle(new CreateAdminDatabaseRowCommand("Categories", values), CancellationToken.None);

        Assert.Equal("row-1", result);
        service.VerifyAll();
    }
}
