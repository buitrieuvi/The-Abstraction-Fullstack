using MediatR;
using TheAbstraction.Application.Common.Interfaces;
using TheAbstraction.Application.DTOs.Media;
using TheAbstraction.Application.DTOs.Product;

namespace TheAbstraction.Application.Commands.Product;

public class CreateProductCommand : ProductWriteRequest, IRequest<ProductResponseDTO> { }
public class UpdateProductCommand : ProductWriteRequest, IRequest<ProductResponseDTO> { public string Id { get; set; } = string.Empty; }
public record DeleteProductCommand(string Id, string OwnerId) : IRequest<bool>;
public record DeleteProductVariantCommand(string ProductId, string VariantId, string OwnerId) : IRequest<bool>;
public record SortProductVariantsCommand(string ProductId, string OwnerId, IReadOnlyList<string> VariantIds) : IRequest<ProductResponseDTO>;
public record AddProductImagesCommand(string ProductId, string OwnerId, IReadOnlyList<ImageUpload> Images) : IRequest<ProductResponseDTO>;
public record DeleteProductImageCommand(string ProductId, string ImageId, string OwnerId) : IRequest<bool>;

public class CreateProductCommandHandler(IProductService service) : IRequestHandler<CreateProductCommand, ProductResponseDTO>
{
    public Task<ProductResponseDTO> Handle(CreateProductCommand request, CancellationToken cancellationToken) => service.CreateAsync(request, cancellationToken);
}

public class UpdateProductCommandHandler(IProductService service) : IRequestHandler<UpdateProductCommand, ProductResponseDTO>
{
    public Task<ProductResponseDTO> Handle(UpdateProductCommand request, CancellationToken cancellationToken) => service.UpdateAsync(request.Id, request.OwnerId!, request, cancellationToken);
}

public class DeleteProductCommandHandler(IProductService service) : IRequestHandler<DeleteProductCommand, bool>
{
    public Task<bool> Handle(DeleteProductCommand request, CancellationToken cancellationToken) => service.DeleteAsync(request.Id, request.OwnerId, cancellationToken);
}

public class DeleteProductVariantCommandHandler(IProductService service) : IRequestHandler<DeleteProductVariantCommand, bool>
{
    public Task<bool> Handle(DeleteProductVariantCommand request, CancellationToken cancellationToken) => service.DeleteVariantAsync(request.ProductId, request.VariantId, request.OwnerId, cancellationToken);
}

public class SortProductVariantsCommandHandler(IProductService service) : IRequestHandler<SortProductVariantsCommand, ProductResponseDTO>
{
    public Task<ProductResponseDTO> Handle(SortProductVariantsCommand request, CancellationToken cancellationToken) => service.SortVariantsAsync(request.ProductId, request.OwnerId, request.VariantIds, cancellationToken);
}

public class AddProductImagesCommandHandler(IProductService service) : IRequestHandler<AddProductImagesCommand, ProductResponseDTO>
{
    public Task<ProductResponseDTO> Handle(AddProductImagesCommand request, CancellationToken cancellationToken) => service.AddImagesAsync(request.ProductId, request.OwnerId, request.Images, cancellationToken);
}

public class DeleteProductImageCommandHandler(IProductService service) : IRequestHandler<DeleteProductImageCommand, bool>
{
    public Task<bool> Handle(DeleteProductImageCommand request, CancellationToken cancellationToken) => service.DeleteImageAsync(request.ProductId, request.ImageId, request.OwnerId, cancellationToken);
}
