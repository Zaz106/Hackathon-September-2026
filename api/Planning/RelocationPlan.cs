namespace CampusOutagePlanner.Planning;

/// <summary>Response shape for GET /plan.</summary>
public record RelocationPlan(
    string From,
    bool StayPut,
    List<RelocationOption> FullyPowered,
    List<RelocationOption> PartiallyPowered);
