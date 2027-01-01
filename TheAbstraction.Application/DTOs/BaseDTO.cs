namespace TheAbstraction.Application.DTOs
{
    public class BaseDTO
    {
        public string Id { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
        public DateTime ModifiedDate { get; set; }
        public bool IsActive { get; set; }
    }
}