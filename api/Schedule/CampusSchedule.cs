namespace CampusOutagePlanner.Schedule;

/// <summary>Response shape for GET /schedule.</summary>
public record CampusSchedule(string CampusId, List<OutageText> Outages);

/// <summary>An outage window as "HH:mm" strings.</summary>
public record OutageText(string Start, string End)
{
    public static OutageText From(OutageWindow window) =>
        new(TimeText.Format(window.StartMinute), TimeText.Format(window.EndMinute));
}
