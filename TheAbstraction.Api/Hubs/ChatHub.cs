using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using TheAbstraction.Application.Commands.Social;

namespace TheAbstraction.Api.Hubs;

[Authorize]
public sealed class ChatHub(IMediator mediator) : Hub
{
    public async Task SendMessage(string recipientId, string content)
    {
        var senderId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new HubException("User identity is missing.");
        var message = await mediator.Send(new SendSocialMessageCommand(senderId, recipientId, content), Context.ConnectionAborted);
        await Clients.Users(new[] { senderId, recipientId }).SendAsync("MessageReceived", message, Context.ConnectionAborted);
    }
}
