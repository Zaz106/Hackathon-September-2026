namespace CampusOutagePlanner.Campuses;

/// <summary>In-memory seed data for the four Johannesburg campuses.</summary>
public static class CampusSeed
{
    public static readonly IReadOnlyList<Campus> All =
    [
        // TODO verify coordinates from Google Maps.
        new("sandton",  "Sandton",          -26.1076, 28.0567, Block: 0, StudySeats: 400),
        new("ruimsig",  "Ruimsig",          -26.0965, 27.9101, Block: 1, StudySeats: 250),
        new("rosebank", "Rosebank College", -26.1450, 28.0430, Block: 2, StudySeats: 300),
        new("vega",     "Vega",             -26.1100, 28.0000, Block: 3, StudySeats: 200),
    ];

    public static Campus? Find(string id) =>
        All.FirstOrDefault(c => string.Equals(c.Id, id, StringComparison.OrdinalIgnoreCase));
}
