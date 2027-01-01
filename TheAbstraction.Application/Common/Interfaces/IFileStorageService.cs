namespace TheAbstraction.Application.Common.Interfaces;

public interface IFileStorageService
{
    Task<string> SavePostImageAsync(string postId, string imageId, string fileName, byte[] data, CancellationToken ct);
    Task<byte[]?> ReadAsync(string storagePath, CancellationToken ct);
    Task DeleteAsync(string storagePath, CancellationToken ct);
    Task DeletePostDirectoryAsync(string postId, CancellationToken ct);
}
