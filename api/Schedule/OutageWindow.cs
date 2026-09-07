namespace CampusOutagePlanner.Schedule;

/// <summary>A contiguous power-off range in minutes since midnight. EndMinute is exclusive (1440 = 24:00).</summary>
public record OutageWindow(int StartMinute, int EndMinute)
{
    public bool Contains(int minute) => minute >= StartMinute && minute < EndMinute;
}
