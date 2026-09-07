using System.Text.Json.Serialization;

namespace CampusOutagePlanner.Planning;

/// <summary>
/// One alternative campus. PoweredFrom is only present for partially powered options
/// (fully powered options omit it from the JSON).
/// </summary>
public record RelocationOption(
    string CampusId,
    int TravelMinutes,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? PoweredFrom,
    string PoweredUntil);
