namespace CampusOutagePlanner.Campuses;

/// <summary>In-memory seed data for the four Johannesburg campuses.</summary>
public static class CampusSeed
{
    public static readonly IReadOnlyList<Campus> All =
    [
            // Coordinates verified from official campus addresses (Sep 2026).
        // Emeris Sandton: 114 Grayston Drive, Sandton (Varsity College + Vega merged Feb 2026)
        new("sandton",   "Emeris Sandton",   -26.1044, 28.0645, Block: 0, StudySeats: 400),
        // Emeris Ruimsig: 144 Peter Rd, Ruimsig, Roodepoort (GPS: 26°05'00"S 27°52'37"E)
        new("ruimsig",   "Emeris Ruimsig",   -26.0833, 27.8769, Block: 1, StudySeats: 250),
        // Rosebank College: 23 Jorissen Street, Braamfontein (GPS: -26.195028, 28.032250)
        new("rosebank",  "Rosebank College", -26.1950, 28.0323, Block: 2, StudySeats: 300),
        // Emeris Waterfall: Riverview Park, 11 Janadel Avenue, Midrand (GPS: -26.0050, 28.1192)
        new("waterfall", "Emeris Waterfall", -26.0050, 28.1192, Block: 3, StudySeats: 200),
    ];

    public static Campus? Find(string id) =>
        All.FirstOrDefault(c => string.Equals(c.Id, id, StringComparison.OrdinalIgnoreCase));
}
