#nullable enable
using TheAbstraction.Application.Commands.User;
using TheAbstraction.Application.DTOs.Media;
using TheAbstraction.Application.DTOs.User;

namespace TheAbstraction.Application.Common.Interfaces.User;

public interface IUserProfileService
{
    Task<UserProfileResponseDTO> GetAsync(string userId, CancellationToken cancellationToken);
    Task<UserProfileResponseDTO> UpsertAsync(UpsertUserProfileCommand request, CancellationToken cancellationToken);
    Task<UserProfileResponseDTO> UploadImageAsync(string userId, string kind, ImageUpload image, CancellationToken cancellationToken);
    Task<UserProfileResponseDTO> DeleteImageAsync(string userId, string kind, CancellationToken cancellationToken);
    Task<StoredImageContent?> GetImageAsync(string userId, string kind, CancellationToken cancellationToken);
}
