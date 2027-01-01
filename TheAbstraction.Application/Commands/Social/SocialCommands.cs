using MediatR;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Application.DTOs.Social;

namespace TheAbstraction.Application.Commands.Social;

public record CreateSocialPostCommand(string UserId, string Content, string Title, IReadOnlyList<PostImageUpload> Images) : IRequest<SocialPostDto>;
public record UpdateSocialPostCommand(string UserId, string PostId, string Content) : IRequest<SocialPostDto>;
public record DeleteSocialPostCommand(string UserId, string PostId) : IRequest<bool>;
public record CreateSocialCommentCommand(string UserId, string PostId, string Content) : IRequest<SocialCommentDto>;
public record DeleteSocialCommentCommand(string UserId, string CommentId) : IRequest<bool>;
public record SetSocialPostLikeCommand(string UserId, string PostId, bool Liked) : IRequest;
public record SendFriendRequestCommand(string UserId, string AddresseeId) : IRequest;
public record AcceptFriendRequestCommand(string UserId, string RequesterId) : IRequest;
public record RemoveFriendshipCommand(string UserId, string OtherUserId) : IRequest<bool>;
public record SendSocialMessageCommand(string UserId, string OtherUserId, string Content) : IRequest<SocialMessageDto>;

public class CreateSocialPostCommandHandler(ISocialService service) : IRequestHandler<CreateSocialPostCommand, SocialPostDto>
{
    public Task<SocialPostDto> Handle(CreateSocialPostCommand request, CancellationToken cancellationToken) =>
        service.CreatePostAsync(request.UserId, request.Content, request.Title, request.Images, cancellationToken);
}

public class UpdateSocialPostCommandHandler(ISocialService service) : IRequestHandler<UpdateSocialPostCommand, SocialPostDto>
{
    public Task<SocialPostDto> Handle(UpdateSocialPostCommand request, CancellationToken cancellationToken) =>
        service.UpdatePostAsync(request.UserId, request.PostId, request.Content, cancellationToken);
}

public class DeleteSocialPostCommandHandler(ISocialService service) : IRequestHandler<DeleteSocialPostCommand, bool>
{
    public Task<bool> Handle(DeleteSocialPostCommand request, CancellationToken cancellationToken) =>
        service.DeletePostAsync(request.UserId, request.PostId, cancellationToken);
}

public class CreateSocialCommentCommandHandler(ISocialService service) : IRequestHandler<CreateSocialCommentCommand, SocialCommentDto>
{
    public Task<SocialCommentDto> Handle(CreateSocialCommentCommand request, CancellationToken cancellationToken) =>
        service.CreateCommentAsync(request.UserId, request.PostId, request.Content, cancellationToken);
}

public class DeleteSocialCommentCommandHandler(ISocialService service) : IRequestHandler<DeleteSocialCommentCommand, bool>
{
    public Task<bool> Handle(DeleteSocialCommentCommand request, CancellationToken cancellationToken) =>
        service.DeleteCommentAsync(request.UserId, request.CommentId, cancellationToken);
}

public class SetSocialPostLikeCommandHandler(ISocialService service) : IRequestHandler<SetSocialPostLikeCommand>
{
    public Task Handle(SetSocialPostLikeCommand request, CancellationToken cancellationToken) =>
        service.SetLikeAsync(request.UserId, request.PostId, request.Liked, cancellationToken);
}

public class SendFriendRequestCommandHandler(ISocialService service) : IRequestHandler<SendFriendRequestCommand>
{
    public Task Handle(SendFriendRequestCommand request, CancellationToken cancellationToken) =>
        service.SendFriendRequestAsync(request.UserId, request.AddresseeId, cancellationToken);
}

public class AcceptFriendRequestCommandHandler(ISocialService service) : IRequestHandler<AcceptFriendRequestCommand>
{
    public Task Handle(AcceptFriendRequestCommand request, CancellationToken cancellationToken) =>
        service.AcceptFriendRequestAsync(request.UserId, request.RequesterId, cancellationToken);
}

public class RemoveFriendshipCommandHandler(ISocialService service) : IRequestHandler<RemoveFriendshipCommand, bool>
{
    public Task<bool> Handle(RemoveFriendshipCommand request, CancellationToken cancellationToken) =>
        service.RemoveFriendshipAsync(request.UserId, request.OtherUserId, cancellationToken);
}

public class SendSocialMessageCommandHandler(ISocialService service) : IRequestHandler<SendSocialMessageCommand, SocialMessageDto>
{
    public Task<SocialMessageDto> Handle(SendSocialMessageCommand request, CancellationToken cancellationToken) =>
        service.SendMessageAsync(request.UserId, request.OtherUserId, request.Content, cancellationToken);
}
