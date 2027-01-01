using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using TheAbstraction.Application.Commands.User;
using TheAbstraction.Application.Common.Exceptions;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Application.Common.Interfaces.User;
using TheAbstraction.Application.DTOs.Media;
using TheAbstraction.Application.DTOs.User;
using TheAbstraction.Infrastructure.Data;
using TheAbstraction.Infrastructure.Identity;
using TheAbstraction.Domain.Entities;

namespace TheAbstraction.Infrastructure.Services.User;

public class UserProfileService(
    ApplicationDbContext context,
    UserManager<ApplicationUser> userManager,
    IFileStorageService fileStorage) : IUserProfileService
{
    public async Task<UserProfileResponseDTO> GetAsync(string userId, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(userId) ?? throw new NotFoundException("User not found");
        var profile = await context.UserProfiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == userId, cancellationToken);
        return ToResponse(user, profile ?? new UserProfile { UserId = userId });
    }

    public async Task<UserProfileResponseDTO> UpsertAsync(UpsertUserProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(request.UserId) ?? throw new NotFoundException("User not found");
        var profile = await GetOrCreateProfileAsync(request.UserId, cancellationToken);

        profile.Bio = request.Bio;
        profile.Headline = request.Headline;
        profile.Location = request.Location;
        // Preserve stored uploaded images; only keep legacy URL values when no uploaded file exists.
        if (string.IsNullOrWhiteSpace(profile.AvatarStoragePath) && !IsInternalProfileImageUrl(request.AvatarUrl))
            profile.AvatarUrl = request.AvatarUrl;
        if (string.IsNullOrWhiteSpace(profile.CoverStoragePath) && !IsInternalProfileImageUrl(request.CoverImageUrl))
            profile.CoverImageUrl = request.CoverImageUrl;
        profile.WebsiteUrl = request.WebsiteUrl;
        profile.Pronouns = request.Pronouns;
        profile.DateOfBirth = request.DateOfBirth;
        profile.Theme = request.Theme;
        profile.AccentColor = request.AccentColor;
        profile.Interests = JsonSerializer.Serialize(request.Interests ?? []);
        profile.Skills = JsonSerializer.Serialize(request.Skills ?? []);
        profile.SocialLinks = JsonSerializer.Serialize(request.SocialLinks ?? []);
        profile.ModifiedDate = DateTime.UtcNow;
        await context.SaveChangesAsync(cancellationToken);
        return ToResponse(user, profile);
    }

    public async Task<UserProfileResponseDTO> UploadImageAsync(string userId, string kind, ImageUpload image, CancellationToken cancellationToken)
    {
        var normalizedKind = NormalizeKind(kind);
        ImageValidation.ValidateOrThrow(image);
        var user = await userManager.FindByIdAsync(userId) ?? throw new NotFoundException("User not found");
        var profile = await GetOrCreateProfileAsync(userId, cancellationToken);

        var imageId = Guid.NewGuid().ToString("N");
        var safeFileName = Path.GetFileName(image.FileName);
        var newPath = await fileStorage.SaveImageAsync("profiles", userId, imageId, safeFileName, image.Data, cancellationToken);
        string? previousPath;

        try
        {
            if (normalizedKind == "avatar")
            {
                previousPath = profile.AvatarStoragePath;
                profile.AvatarImageId = imageId;
                profile.AvatarFileName = safeFileName;
                profile.AvatarContentType = image.ContentType;
                profile.AvatarStoragePath = newPath;
                profile.AvatarUrl = null;
            }
            else
            {
                previousPath = profile.CoverStoragePath;
                profile.CoverImageId = imageId;
                profile.CoverFileName = safeFileName;
                profile.CoverContentType = image.ContentType;
                profile.CoverStoragePath = newPath;
                profile.CoverImageUrl = null;
            }

            profile.ModifiedDate = DateTime.UtcNow;
            await context.SaveChangesAsync(cancellationToken);
        }
        catch
        {
            try { await fileStorage.DeleteAsync(newPath, CancellationToken.None); }
            catch { /* Best-effort cleanup on failed upload. */ }
            throw;
        }

        if (!string.IsNullOrWhiteSpace(previousPath) && previousPath != newPath)
        {
            try { await fileStorage.DeleteAsync(previousPath, cancellationToken); }
            catch { /* Best-effort cleanup of replaced file. */ }
        }

        return ToResponse(user, profile);
    }

    public async Task<UserProfileResponseDTO> DeleteImageAsync(string userId, string kind, CancellationToken cancellationToken)
    {
        var normalizedKind = NormalizeKind(kind);
        var user = await userManager.FindByIdAsync(userId) ?? throw new NotFoundException("User not found");
        var profile = await context.UserProfiles.FirstOrDefaultAsync(p => p.UserId == userId, cancellationToken);
        if (profile is null)
            return ToResponse(user, new UserProfile { UserId = userId });

        string? previousPath;
        if (normalizedKind == "avatar")
        {
            previousPath = profile.AvatarStoragePath;
            profile.AvatarImageId = null;
            profile.AvatarFileName = null;
            profile.AvatarContentType = null;
            profile.AvatarStoragePath = null;
            profile.AvatarUrl = null;
        }
        else
        {
            previousPath = profile.CoverStoragePath;
            profile.CoverImageId = null;
            profile.CoverFileName = null;
            profile.CoverContentType = null;
            profile.CoverStoragePath = null;
            profile.CoverImageUrl = null;
        }

        profile.ModifiedDate = DateTime.UtcNow;
        await context.SaveChangesAsync(cancellationToken);

        if (!string.IsNullOrWhiteSpace(previousPath))
        {
            try { await fileStorage.DeleteAsync(previousPath, cancellationToken); }
            catch { /* Best-effort cleanup of deleted file. */ }
        }

        return ToResponse(user, profile);
    }

    public async Task<StoredImageContent?> GetImageAsync(string userId, string kind, CancellationToken cancellationToken)
    {
        var normalizedKind = NormalizeKind(kind);
        var profile = await context.UserProfiles.AsNoTracking().FirstOrDefaultAsync(p => p.UserId == userId, cancellationToken);
        if (profile is null) return null;

        var (storagePath, contentType, fileName) = normalizedKind == "avatar"
            ? (profile.AvatarStoragePath, profile.AvatarContentType, profile.AvatarFileName)
            : (profile.CoverStoragePath, profile.CoverContentType, profile.CoverFileName);

        if (string.IsNullOrWhiteSpace(storagePath)) return null;
        var data = await fileStorage.ReadAsync(storagePath, cancellationToken);
        return data is null
            ? null
            : new StoredImageContent(fileName ?? $"{normalizedKind}.bin", contentType ?? "application/octet-stream", data);
    }

    private async Task<UserProfile> GetOrCreateProfileAsync(string userId, CancellationToken cancellationToken)
    {
        var profile = await context.UserProfiles.FirstOrDefaultAsync(p => p.UserId == userId, cancellationToken);
        if (profile is null)
        {
            profile = new UserProfile { UserId = userId };
            context.UserProfiles.Add(profile);
        }
        return profile;
    }

    private static string NormalizeKind(string kind) => kind.Trim().ToLowerInvariant() switch
    {
        "avatar" => "avatar",
        "cover" => "cover",
        _ => throw new BadRequestException("Image kind must be avatar or cover")
    };

    private static bool IsInternalProfileImageUrl(string? url) =>
        !string.IsNullOrWhiteSpace(url) &&
        url.StartsWith("/api/v1/users/", StringComparison.OrdinalIgnoreCase) &&
        (url.Contains("/profile/avatar", StringComparison.OrdinalIgnoreCase) || url.Contains("/profile/cover", StringComparison.OrdinalIgnoreCase));

    private static UserProfileResponseDTO ToResponse(ApplicationUser user, UserProfile profile) => new()
    {
        UserId = user.Id,
        FullName = user.FullName,
        UserName = user.UserName,
        Bio = profile.Bio,
        Headline = profile.Headline,
        Location = profile.Location,
        AvatarUrl = !string.IsNullOrWhiteSpace(profile.AvatarStoragePath) && !string.IsNullOrWhiteSpace(profile.AvatarImageId)
            ? $"/api/v1/users/{Uri.EscapeDataString(user.Id)}/profile/avatar?v={Uri.EscapeDataString(profile.AvatarImageId)}"
            : profile.AvatarUrl,
        AvatarImageId = !string.IsNullOrWhiteSpace(profile.AvatarStoragePath) ? profile.AvatarImageId : null,
        CoverImageUrl = !string.IsNullOrWhiteSpace(profile.CoverStoragePath) && !string.IsNullOrWhiteSpace(profile.CoverImageId)
            ? $"/api/v1/users/{Uri.EscapeDataString(user.Id)}/profile/cover?v={Uri.EscapeDataString(profile.CoverImageId)}"
            : profile.CoverImageUrl,
        CoverImageId = !string.IsNullOrWhiteSpace(profile.CoverStoragePath) ? profile.CoverImageId : null,
        WebsiteUrl = profile.WebsiteUrl,
        Pronouns = profile.Pronouns,
        DateOfBirth = profile.DateOfBirth,
        Theme = profile.Theme,
        AccentColor = profile.AccentColor,
        Interests = Read<List<string>>(profile.Interests) ?? [],
        Skills = Read<List<string>>(profile.Skills) ?? [],
        SocialLinks = Read<Dictionary<string, string>>(profile.SocialLinks) ?? []
    };

    private static T? Read<T>(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return default;
        try { return JsonSerializer.Deserialize<T>(json); }
        catch (JsonException) { return default; }
    }
}
