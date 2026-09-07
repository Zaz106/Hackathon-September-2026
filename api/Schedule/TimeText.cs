namespace CampusOutagePlanner.Schedule;

/// <summary>Converts between minutes-since-midnight and "HH:mm" strings ("24:00" is allowed as an end time).</summary>
public static class TimeText
{
    public const int DayMinutes = 1440;

    public static string Format(int minute) => $"{minute / 60:00}:{minute % 60:00}";

    /// <summary>Parses "HH:mm". Returns null when the text is not a valid time of day (00:00 to 24:00).</summary>
    public static int? Parse(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;

        var parts = text.Trim().Split(':');
        if (parts.Length != 2) return null;
        if (!int.TryParse(parts[0], out var hours) || !int.TryParse(parts[1], out var minutes)) return null;
        if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59) return null;

        var total = hours * 60 + minutes;
        return total <= DayMinutes ? total : null;
    }
}
