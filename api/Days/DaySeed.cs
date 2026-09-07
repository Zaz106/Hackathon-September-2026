namespace CampusOutagePlanner.Days;

/// <summary>Per-day load-shedding stage seed data for September–October 2026.</summary>
public static class DaySeed
{
    // Curated 60-day schedule with enough variation to showcase all stages.
    private static readonly Dictionary<string, int> KnownDays = new()
    {
        { "2026-09-01", 2 }, { "2026-09-02", 4 }, { "2026-09-03", 1 }, { "2026-09-04", 5 },
        { "2026-09-05", 3 }, { "2026-09-06", 6 }, { "2026-09-07", 4 }, { "2026-09-08", 1 },
        { "2026-09-09", 2 }, { "2026-09-10", 5 }, { "2026-09-11", 3 }, { "2026-09-12", 6 },
        { "2026-09-13", 1 }, { "2026-09-14", 4 }, { "2026-09-15", 2 }, { "2026-09-16", 5 },
        { "2026-09-17", 3 }, { "2026-09-18", 6 }, { "2026-09-19", 1 }, { "2026-09-20", 4 },
        { "2026-09-21", 2 }, { "2026-09-22", 5 }, { "2026-09-23", 3 }, { "2026-09-24", 6 },
        { "2026-09-25", 1 }, { "2026-09-26", 4 }, { "2026-09-27", 2 }, { "2026-09-28", 5 },
        { "2026-09-29", 3 }, { "2026-09-30", 6 }, { "2026-10-01", 1 }, { "2026-10-02", 4 },
        { "2026-10-03", 2 }, { "2026-10-04", 5 }, { "2026-10-05", 3 }, { "2026-10-06", 6 },
        { "2026-10-07", 1 }, { "2026-10-08", 4 }, { "2026-10-09", 2 }, { "2026-10-10", 5 },
        { "2026-10-11", 3 }, { "2026-10-12", 6 }, { "2026-10-13", 1 }, { "2026-10-14", 4 },
        { "2026-10-15", 2 }, { "2026-10-16", 5 }, { "2026-10-17", 3 }, { "2026-10-18", 6 },
        { "2026-10-19", 1 }, { "2026-10-20", 4 }, { "2026-10-21", 2 }, { "2026-10-22", 5 },
        { "2026-10-23", 3 }, { "2026-10-24", 6 }, { "2026-10-25", 1 }, { "2026-10-26", 4 },
        { "2026-10-27", 2 }, { "2026-10-28", 5 }, { "2026-10-29", 3 }, { "2026-10-30", 6 },
    };

    public static int StageForDate(DateOnly date)
    {
        var key = date.ToString("yyyy-MM-dd");
        return KnownDays.TryGetValue(key, out var stage) ? stage : ((date.DayOfYear % 6) + 1);
    }

    public static IReadOnlyList<DayInfo> GetDays(DateOnly from, int count = 30) =>
        Enumerable.Range(0, count)
            .Select(i => from.AddDays(i))
            .Select(d => new DayInfo(d.ToString("yyyy-MM-dd"), StageForDate(d)))
            .ToList();
}
