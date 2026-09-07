namespace CampusOutagePlanner.Days;

/// <summary>Response shape for GET /days — one entry per day in the returned window.</summary>
public record DayInfo(string Date, int Stage);
