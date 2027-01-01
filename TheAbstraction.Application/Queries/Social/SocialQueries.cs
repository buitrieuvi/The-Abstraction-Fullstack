using MediatR;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Application.DTOs.Social;

namespace TheAbstraction.Application.Queries.Social;

public record GetSocialFeedQuery(string UserId, int Page, int PageSize) : IRequest<IReadOnlyList<SocialPostDto>>;
public record GetSocialUserPostsQuery(string ViewerId, string AuthorId) : IRequest<IReadOnlyList<SocialPostDto>>;
public record GetSocialPostImageQuery(string UserId, string PostId, string ImageId) : IRequest<SocialPostImageContent?>;
public record GetSocialCommentsQuery(string PostId) : IRequest<IReadOnlyList<SocialCommentDto>>;
public record GetSocialFriendsQuery(string UserId) : IRequest<IReadOnlyList<FriendDto>>;
public record SearchSocialUsersQuery(string UserId, string Query) : IRequest<IReadOnlyList<FriendDto>>;
public record GetSocialFriendRequestsQuery(string UserId) : IRequest<IReadOnlyList<FriendDto>>;
public record GetSocialMessagesQuery(string UserId, string OtherUserId, int Take) : IRequest<IReadOnlyList<SocialMessageDto>>;

public class GetSocialFeedQueryHandler(ISocialService service) : IRequestHandler<GetSocialFeedQuery, IReadOnlyList<SocialPostDto>>
{
    public Task<IReadOnlyList<SocialPostDto>> Handle(GetSocialFeedQuery request, CancellationToken cancellationToken) =>
        service.GetFeedAsync(request.UserId, request.Page, request.PageSize, cancellationToken);
}

public class GetSocialUserPostsQueryHandler(ISocialService service) : IRequestHandler<GetSocialUserPostsQuery, IReadOnlyList<SocialPostDto>>
{
    public Task<IReadOnlyList<SocialPostDto>> Handle(GetSocialUserPostsQuery request, CancellationToken cancellationToken) =>
        service.GetUserPostsAsync(request.ViewerId, request.AuthorId, cancellationToken);
}

public class GetSocialPostImageQueryHandler(ISocialService service) : IRequestHandler<GetSocialPostImageQuery, SocialPostImageContent?>
{
    public Task<SocialPostImageContent?> Handle(GetSocialPostImageQuery request, CancellationToken cancellationToken) =>
        service.GetPostImageAsync(request.UserId, request.PostId, request.ImageId, cancellationToken);
}

public class GetSocialCommentsQueryHandler(ISocialService service) : IRequestHandler<GetSocialCommentsQuery, IReadOnlyList<SocialCommentDto>>
{
    public Task<IReadOnlyList<SocialCommentDto>> Handle(GetSocialCommentsQuery request, CancellationToken cancellationToken) =>
        service.GetCommentsAsync(request.PostId, cancellationToken);
}

public class GetSocialFriendsQueryHandler(ISocialService service) : IRequestHandler<GetSocialFriendsQuery, IReadOnlyList<FriendDto>>
{
    public Task<IReadOnlyList<FriendDto>> Handle(GetSocialFriendsQuery request, CancellationToken cancellationToken) =>
        service.GetFriendsAsync(request.UserId, cancellationToken);
}

public class SearchSocialUsersQueryHandler(ISocialService service) : IRequestHandler<SearchSocialUsersQuery, IReadOnlyList<FriendDto>>
{
    public Task<IReadOnlyList<FriendDto>> Handle(SearchSocialUsersQuery request, CancellationToken cancellationToken) =>
        service.SearchUsersAsync(request.UserId, request.Query, cancellationToken);
}

public class GetSocialFriendRequestsQueryHandler(ISocialService service) : IRequestHandler<GetSocialFriendRequestsQuery, IReadOnlyList<FriendDto>>
{
    public Task<IReadOnlyList<FriendDto>> Handle(GetSocialFriendRequestsQuery request, CancellationToken cancellationToken) =>
        service.GetFriendRequestsAsync(request.UserId, cancellationToken);
}

public class GetSocialMessagesQueryHandler(ISocialService service) : IRequestHandler<GetSocialMessagesQuery, IReadOnlyList<SocialMessageDto>>
{
    public Task<IReadOnlyList<SocialMessageDto>> Handle(GetSocialMessagesQuery request, CancellationToken cancellationToken) =>
        service.GetMessagesAsync(request.UserId, request.OtherUserId, request.Take, cancellationToken);
}
