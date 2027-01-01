using TheAbstraction.Application.DTOs.Social;

namespace TheAbstraction.Application.Common.Interfaces;

public interface ISocialService
{
    Task<IReadOnlyList<SocialPostDto>> GetFeedAsync(string userId, int page, int pageSize, CancellationToken ct);
    Task<SocialPostDto> CreatePostAsync(string userId, string content, string title, IReadOnlyList<PostImageUpload> images, CancellationToken ct);
    Task<SocialPostImageContent?> GetPostImageAsync(string userId, string postId, string imageId, CancellationToken ct);
    Task<bool> DeletePostAsync(string userId, string postId, CancellationToken ct);
    Task<SocialPostDto> UpdatePostAsync(string userId, string postId, string content, CancellationToken ct);
    Task<IReadOnlyList<SocialPostDto>> GetUserPostsAsync(string viewerId, string authorId, CancellationToken ct);
    Task<IReadOnlyList<SocialCommentDto>> GetCommentsAsync(string postId, CancellationToken ct);
    Task<SocialCommentDto> CreateCommentAsync(string userId, string postId, string content, CancellationToken ct);
    Task<bool> DeleteCommentAsync(string userId, string commentId, CancellationToken ct);
    Task SetLikeAsync(string userId, string postId, bool liked, CancellationToken ct);
    Task SendFriendRequestAsync(string userId, string addresseeId, CancellationToken ct);
    Task AcceptFriendRequestAsync(string userId, string requesterId, CancellationToken ct);
    Task<bool> RemoveFriendshipAsync(string userId, string otherUserId, CancellationToken ct);
    Task<IReadOnlyList<FriendDto>> GetFriendsAsync(string userId, CancellationToken ct);
    Task<IReadOnlyList<SocialMessageDto>> GetMessagesAsync(string userId, string otherUserId, int take, CancellationToken ct);
    Task<SocialMessageDto> SendMessageAsync(string userId, string otherUserId, string content, CancellationToken ct);
    Task<IReadOnlyList<FriendDto>> GetFriendRequestsAsync(string userId, CancellationToken ct);
    Task<IReadOnlyList<FriendDto>> SearchUsersAsync(string userId, string query, CancellationToken ct);
}
