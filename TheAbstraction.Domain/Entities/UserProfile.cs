#nullable enable
namespace TheAbstraction.Domain.Entities;

public class UserProfile : BaseEntity
{
    public string UserId { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public string? Headline { get; set; }
    public string? Location { get; set; }
    public string? AvatarUrl { get; set; }
    public string? AvatarImageId { get; set; }
    public string? AvatarFileName { get; set; }
    public string? AvatarContentType { get; set; }
    public string? AvatarStoragePath { get; set; }
    public string? CoverImageUrl { get; set; }
    public string? CoverImageId { get; set; }
    public string? CoverFileName { get; set; }
    public string? CoverContentType { get; set; }
    public string? CoverStoragePath { get; set; }
    public string? WebsiteUrl { get; set; }
    public string? Pronouns { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Theme { get; set; }
    public string? AccentColor { get; set; }
    public string? Interests { get; set; }
    public string? Skills { get; set; }
    public string? SocialLinks { get; set; }
}
