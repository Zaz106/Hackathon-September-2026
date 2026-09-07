using CampusOutagePlanner.Campuses;
using CampusOutagePlanner.Schedule;

namespace CampusOutagePlanner.Planning;

/// <summary>Filters and ranks the other campuses for a power window [start, end) at a given stage.</summary>
public static class RelocationPlanner
{
    public static RelocationPlan Plan(Campus home, int start, int end, int stage)
    {
        var windowMinutes = end - start;
        var homeOutages = ScheduleGenerator.OutagesFor(home.Block, stage);
        var stayPut = PoweredMinutes(homeOutages, start, end) == windowMinutes;

        var fully = new List<RelocationOption>();
        var partial = new List<(RelocationOption Option, int OverlapMinutes)>();

        foreach (var campus in CampusSeed.All.Where(c => c.Id != home.Id))
        {
            var outages = ScheduleGenerator.OutagesFor(campus.Block, stage);
            var stretches = ScheduleGenerator.PoweredStretches(outages, start, end);
            var overlap = stretches.Sum(s => s.Until - s.From);
            var travel = TravelMatrix.Minutes(home.Id, campus.Id);

            if (overlap == windowMinutes)
            {
                var poweredUntil = NextOutageStart(outages, end);
                fully.Add(new RelocationOption(campus.Id, travel, PoweredFrom: null, TimeText.Format(poweredUntil)));
            }
            else if (overlap > 0)
            {
                // Report the longest powered stretch inside the window; rank by total powered minutes.
                var best = stretches.MaxBy(s => s.Until - s.From);
                partial.Add((new RelocationOption(campus.Id, travel, TimeText.Format(best.From), TimeText.Format(best.Until)), overlap));
            }
        }

        var fullyRanked = fully.OrderBy(o => o.TravelMinutes).ToList();
        var partialRanked = partial
            .OrderByDescending(p => p.OverlapMinutes)
            .ThenBy(p => p.Option.TravelMinutes)
            .Select(p => p.Option)
            .ToList();

        return new RelocationPlan(home.Id, stayPut, fullyRanked, partialRanked);
    }

    private static int PoweredMinutes(IReadOnlyList<OutageWindow> outages, int start, int end) =>
        ScheduleGenerator.PoweredStretches(outages, start, end).Sum(s => s.Until - s.From);

    /// <summary>Start of the first outage at or after <paramref name="minute"/>, or 24:00 if there is none.</summary>
    private static int NextOutageStart(IReadOnlyList<OutageWindow> outages, int minute) =>
        outages.FirstOrDefault(w => w.StartMinute >= minute)?.StartMinute ?? TimeText.DayMinutes;
}
