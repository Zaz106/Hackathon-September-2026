namespace CampusOutagePlanner.Campuses;

/// <summary>Hardcoded driving minutes between campuses. Symmetric, 0 on the diagonal.</summary>
public static class TravelMatrix
{
    // Travel times updated to match verified campus locations (Sep 2026).
    private static readonly string[] Order = ["sandton", "ruimsig", "rosebank", "waterfall"];

    //                                       sandton  ruimsig  rosebank  waterfall
    private static readonly int[,] Minutes4x4 =
    {
        /* sandton   */ {  0,  40,  15,  30 },
        /* ruimsig   */ { 40,   0,  35,  45 },
        /* rosebank  */ { 15,  35,   0,  25 },
        /* waterfall */ { 30,  45,  25,   0 },
    };

    public static int Minutes(string fromId, string toId) =>
        Minutes4x4[IndexOf(fromId), IndexOf(toId)];

    private static int IndexOf(string id)
    {
        var index = Array.IndexOf(Order, id.ToLowerInvariant());
        return index >= 0 ? index : throw new ArgumentException($"Unknown campus '{id}'", nameof(id));
    }
}
