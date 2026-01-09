namespace Core.Entities;

public class CartItem
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string ArabicName { get; set; }
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public required string PictureUrl { get; set; }
    public required string Brand { get; set; }
    public required string Type { get; set; }
}
