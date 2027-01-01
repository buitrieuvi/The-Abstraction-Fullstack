using Microsoft.Extensions.Configuration;
using TheAbstraction.Application.Common.Interfaces;

namespace TheAbstraction.Infrastructure.Services;

public sealed class LocalFileStorageService : IFileStorageService
{
    private readonly string _rootPath;

    public LocalFileStorageService(IConfiguration configuration)
    {
        var configured = configuration["Storage:RootPath"];
        var baseDir = string.IsNullOrWhiteSpace(configured)
            ? Path.Combine(Directory.GetCurrentDirectory(), "App_Data", "uploads")
            : configured;
        _rootPath = Path.GetFullPath(baseDir);
    }

    public Task<string> SavePostImageAsync(string postId, string imageId, string fileName, byte[] data, CancellationToken ct) =>
        SaveImageAsync("social", postId, imageId, fileName, data, ct);

    public async Task<string> SaveImageAsync(string folder, string ownerId, string imageId, string fileName, byte[] data, CancellationToken ct)
    {
        var safeFolder = SanitizeSegment(folder);
        var safeOwnerId = SanitizeSegment(ownerId);
        var safeImageId = SanitizeSegment(imageId);
        var ext = Path.GetExtension(Path.GetFileName(fileName));
        if (string.IsNullOrEmpty(ext) || ext.Length > 10 || ext.Any(c => !char.IsLetterOrDigit(c) && c != '.'))
            ext = ".bin";

        var relativePath = Path.Combine(safeFolder, safeOwnerId, $"{safeImageId}{ext.ToLowerInvariant()}");
        var fullPath = ResolveSafePath(relativePath);
        Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);
        await File.WriteAllBytesAsync(fullPath, data, ct);
        return relativePath.Replace('\\', '/');
    }

    public async Task<byte[]?> ReadAsync(string storagePath, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(storagePath)) return null;
        var fullPath = ResolveSafePath(storagePath);
        return File.Exists(fullPath) ? await File.ReadAllBytesAsync(fullPath, ct) : null;
    }

    public Task DeleteAsync(string storagePath, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(storagePath)) return Task.CompletedTask;
        var fullPath = ResolveSafePath(storagePath);
        if (File.Exists(fullPath)) File.Delete(fullPath);
        return Task.CompletedTask;
    }

    public Task DeletePostDirectoryAsync(string postId, CancellationToken ct) =>
        DeleteDirectoryAsync("social", postId, ct);

    public Task DeleteDirectoryAsync(string folder, string ownerId, CancellationToken ct)
    {
        var safeFolder = SanitizeSegment(folder);
        var safeOwnerId = SanitizeSegment(ownerId);
        var dir = ResolveSafePath(Path.Combine(safeFolder, safeOwnerId));
        if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        return Task.CompletedTask;
    }

    private string ResolveSafePath(string relativePath)
    {
        var combined = Path.GetFullPath(Path.Combine(_rootPath, relativePath));
        var rootWithSep = _rootPath.EndsWith(Path.DirectorySeparatorChar)
            ? _rootPath
            : _rootPath + Path.DirectorySeparatorChar;
        if (!combined.StartsWith(rootWithSep, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Invalid storage path.");
        return combined;
    }

    private static string SanitizeSegment(string value)
    {
        var cleaned = Path.GetFileName(value.Trim());
        if (string.IsNullOrEmpty(cleaned) || cleaned is "." or "..")
            throw new InvalidOperationException("Invalid storage path segment.");
        return cleaned;
    }
}
