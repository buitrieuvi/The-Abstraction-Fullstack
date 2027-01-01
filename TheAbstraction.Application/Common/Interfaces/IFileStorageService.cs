namespace TheAbstraction.Application.Common.Interfaces;

public interface IFileStorageService
{
    Task<string> SavePostImageAsync(string postId, string imageId, string fileName, byte[] data, CancellationToken ct);
    Task<string> SaveImageAsync(string folder, string ownerId, string imageId, string fileName, byte[] data, CancellationToken ct);
    Task<byte[]?> ReadAsync(string storagePath, CancellationToken ct);
    Task DeleteAsync(string storagePath, CancellationToken ct);
    Task DeletePostDirectoryAsync(string postId, CancellationToken ct);
    Task DeleteDirectoryAsync(string folder, string ownerId, CancellationToken ct);
}
