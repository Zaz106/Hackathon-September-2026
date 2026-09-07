namespace CampusOutagePlanner.Campuses;

/// <summary>One Emeris campus. Block is the mock City Power load-shedding block (0-3).</summary>
public record Campus(string Id, string Name, double Lat, double Lng, int Block, int StudySeats);
