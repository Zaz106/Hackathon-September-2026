namespace CampusOutagePlanner.Schedule;

/// <summary>
/// Deterministic mock load-shedding schedule.
/// The day has 12 two-hour slots (slot 0 = 00:00-02:00). At a given stage (1-6),
/// block b is off during slots [3b, 3b + stage), wrapping modulo 12.
/// </summary>
public static class ScheduleGenerator
{
    public const int SlotsPerDay = 12;
    public const int SlotMinutes = 120;
    public const int MinStage = 1;
    public const int MaxStage = 6;

    public static bool IsValidStage(int stage) => stage >= MinStage && stage <= MaxStage;

    /// <summary>Outage windows for one block, merged into contiguous ranges and sorted by start time.</summary>
    public static IReadOnlyList<OutageWindow> OutagesFor(int block, int stage)
    {
        var offSlots = new bool[SlotsPerDay];
        for (var k = 0; k < stage; k++)
        {
            offSlots[(3 * block + k) % SlotsPerDay] = true;
        }

        var windows = new List<OutageWindow>();
        var slot = 0;
        while (slot < SlotsPerDay)
        {
            if (!offSlots[slot])
            {
                slot++;
                continue;
            }

            var startSlot = slot;
            while (slot < SlotsPerDay && offSlots[slot]) slot++;
            windows.Add(new OutageWindow(startSlot * SlotMinutes, slot * SlotMinutes));
        }

        return windows;
    }

    public static bool IsPowered(IReadOnlyList<OutageWindow> outages, int minute) =>
        !outages.Any(w => w.Contains(minute));

    /// <summary>Next minute after <paramref name="minute"/> when the powered state flips, or null if it does not flip again today.</summary>
    public static int? NextChange(IReadOnlyList<OutageWindow> outages, int minute)
    {
        foreach (var window in outages)
        {
            if (window.Contains(minute))
            {
                return window.EndMinute < TimeText.DayMinutes ? window.EndMinute : null;
            }

            if (window.StartMinute > minute)
            {
                return window.StartMinute;
            }
        }

        return null;
    }

    /// <summary>Powered sub-ranges inside [start, end), i.e. the window minus any outages. Empty when never powered.</summary>
    public static List<(int From, int Until)> PoweredStretches(IReadOnlyList<OutageWindow> outages, int start, int end)
    {
        var stretches = new List<(int From, int Until)>();
        var cursor = start;

        foreach (var window in outages)
        {
            if (window.EndMinute <= cursor) continue;
            if (window.StartMinute >= end) break;

            if (window.StartMinute > cursor)
            {
                stretches.Add((cursor, Math.Min(window.StartMinute, end)));
            }

            cursor = Math.Max(cursor, window.EndMinute);
        }

        if (cursor < end)
        {
            stretches.Add((cursor, end));
        }

        return stretches;
    }
}
