namespace CampusOutagePlanner.Campuses;

/// <summary>Hardcoded driving minutes between campuses. Symmetric, 0 on the diagonal.</summary>
public static class TravelMatrix
{
    private static readonly string[] Order = ["sandton", "ruimsig", "rosebank", "vega"];

    // TODO adjust placeholder travel times.
    //                                   sandton ruimsig rosebank vega
    private static readonly int[,] Minutes4x4 =
    {
        /* sandton  */ {  0, 45, 15, 20 },
        /* ruimsig  */ { 45,  0, 40, 35 },
        /* rosebank */ { 15, 40,  0, 20 },
        /* vega     */ { 20, 35, 20,  0 },
    };

    public static int Minutes(string fromId, string toId) =>
        Minutes4x4[IndexOf(fromId), IndexOf(toId)];

    private static int IndexOf(string id)
    {
        var index = Array.IndexOf(Order, id.ToLowerInvariant());
        return index >= 0 ? index : throw new ArgumentException($"Unknown campus '{id}'", nameof(id));
    }
}
