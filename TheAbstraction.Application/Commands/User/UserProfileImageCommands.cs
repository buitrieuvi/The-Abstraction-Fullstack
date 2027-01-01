#nullable enable
using MediatR;
using TheAbstraction.Application.Common.Interfaces.User;
using TheAbstraction.Application.DTOs.Media;
using TheAbstraction.Application.DTOs.User;

namespace TheAbstraction.Application.Commands.User;

public record UploadUserProfileImageCommand(string UserId, string Kind, ImageUpload Image) : IRequest<UserProfileResponseDTO>;
public record DeleteUserProfileImageCommand(string UserId, string Kind) : IRequest<UserProfileResponseDTO>;

public class UploadUserProfileImageCommandHandler(IUserProfileService service) : IRequestHandler<UploadUserProfileImageCommand, UserProfileResponseDTO>
{
    public Task<UserProfileResponseDTO> Handle(UploadUserProfileImageCommand request, CancellationToken cancellationToken) =>
        service.UploadImageAsync(request.UserId, request.Kind, request.Image, cancellationToken);
}

public class DeleteUserProfileImageCommandHandler(IUserProfileService service) : IRequestHandler<DeleteUserProfileImageCommand, UserProfileResponseDTO>
{
    public Task<UserProfileResponseDTO> Handle(DeleteUserProfileImageCommand request, CancellationToken cancellationToken) =>
        service.DeleteImageAsync(request.UserId, request.Kind, cancellationToken);
}
