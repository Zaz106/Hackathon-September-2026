namespace CampusOutagePlanner.Planning;

/// <summary>Response item for GET /status. NextChange is "HH:mm" or null when the state does not flip again today.</summary>
public record CampusStatus(string CampusId, bool Powered, string? NextChange);
