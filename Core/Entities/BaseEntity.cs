namespace Core.Entities;

public class BaseEntity
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? ArabicName { get; set; }
    public string? Description { get; set; }
    public string? ArabicDescription { get; set; }
}
