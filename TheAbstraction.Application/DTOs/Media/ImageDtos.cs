#nullable enable
namespace TheAbstraction.Application.DTOs.Media;

public record ImageUpload(string FileName, string ContentType, byte[] Data);
public record StoredImageContent(string FileName, string ContentType, byte[] Data);
