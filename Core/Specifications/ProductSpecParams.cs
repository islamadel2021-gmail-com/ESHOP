namespace Core.Specifications;

public class ProductSpecParams : PagingParams
{
    private List<string> _brands = [];
    public List<string> Brands
    {
        get => _brands; // ?brands=Apple,Samsung
        set => _brands = value.SelectMany(s => s.Split(',', StringSplitOptions.RemoveEmptyEntries)).ToList(); // [Apple, Samsung]
    }

    private List<string> _types = [];
    public List<string> Types
    {
        get => _types; // ?types=Mobile Phones,Earbuds
        set => _types = value.SelectMany(s => s.Split(',', StringSplitOptions.RemoveEmptyEntries)).ToList(); // [Mobile Phones, Earbuds]
    }

    public string? Sort { get; set; }

    private string? _search;
    public string Search
    {
        get => _search ?? "";
        set => _search = value.ToLower();
    }


}
