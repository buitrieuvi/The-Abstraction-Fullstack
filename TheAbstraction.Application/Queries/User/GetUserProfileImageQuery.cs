#nullable enable
using MediatR;
using TheAbstraction.Application.Common.Interfaces.User;
using TheAbstraction.Application.DTOs.Media;

namespace TheAbstraction.Application.Queries.User;

public record GetUserProfileImageQuery(string UserId, string Kind) : IRequest<StoredImageContent?>;

public class GetUserProfileImageQueryHandler(IUserProfileService service) : IRequestHandler<GetUserProfileImageQuery, StoredImageContent?>
{
    public Task<StoredImageContent?> Handle(GetUserProfileImageQuery request, CancellationToken cancellationToken) =>
        service.GetImageAsync(request.UserId, request.Kind, cancellationToken);
}
