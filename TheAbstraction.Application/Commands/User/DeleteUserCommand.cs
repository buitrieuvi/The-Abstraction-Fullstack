using MediatR;
using TheAbstraction.Application.Common.Exceptions;
using TheAbstraction.Application.Common.Interfaces.Auth;

namespace TheAbstraction.Application.Commands.User;

public class DeleteUserCommand : IRequest<int>
{
    public string UserId { get; set; } = string.Empty;
    public string ActorUserId { get; set; } = string.Empty;
    public bool IsAdmin { get; set; }
}

public class DeleteUserCommandHandler(IIdentityService identityService) : IRequestHandler<DeleteUserCommand, int>
{
    public async Task<int> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.ActorUserId))
        {
            throw new ForbiddenAccessException("Bạn cần đăng nhập để xoá tài khoản");
        }

        if (request.IsAdmin || string.Equals(request.ActorUserId, request.UserId, StringComparison.Ordinal))
        {
            var result = await identityService.DeleteUserAsync(request.UserId);
            return result ? 1 : 0;
        }

        throw new ForbiddenAccessException("Bạn không có quyền xoá tài khoản này");
    }
}
