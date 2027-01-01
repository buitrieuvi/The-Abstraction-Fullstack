#nullable enable
using System.Text;
using TheAbstraction.Application.Common.Exceptions;
using TheAbstraction.Application.DTOs.Media;

namespace TheAbstraction.Infrastructure.Services;

internal static class ImageValidation
{
    public const int MaxSizeBytes = 5 * 1024 * 1024;
    public const int MaxSizeMb = 5;

    public static void ValidateOrThrow(ImageUpload image)
    {
        if (image.Data.Length == 0 || image.Data.Length > MaxSizeBytes || !IsValidImage(image.ContentType, image.Data))
            throw new BadRequestException($"Images must be JPEG, PNG, WebP, or GIF and no larger than {MaxSizeMb} MB each");
    }

    public static bool IsValidImage(string contentType, byte[] data) => contentType switch
    {
        "image/jpeg" => data.Length >= 3 && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF,
        "image/png" => data.Length >= 8 && data.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }),
        "image/gif" => data.Length >= 6 && Encoding.ASCII.GetString(data, 0, 6) is "GIF87a" or "GIF89a",
        "image/webp" => data.Length >= 12 && Encoding.ASCII.GetString(data, 0, 4) == "RIFF" && Encoding.ASCII.GetString(data, 8, 4) == "WEBP",
        _ => false
    };
}
