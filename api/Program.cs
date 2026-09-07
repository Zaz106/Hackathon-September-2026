using CampusOutagePlanner.Campuses;
using CampusOutagePlanner.Days;
using CampusOutagePlanner.Planning;
using CampusOutagePlanner.Schedule;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:3000").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
app.UseCors();

// GET /campuses
app.MapGet("/campuses", () => CampusSeed.All);

// GET /days?count=30  — returns per-day stage data for the calendar
app.MapGet("/days", (int? count) =>
    Results.Ok(DaySeed.GetDays(DateOnly.FromDateTime(DateTime.Today), count ?? 30)));

// GET /schedule?stage=4
app.MapGet("/schedule", (int stage) =>
{
    if (!ScheduleGenerator.IsValidStage(stage))
        return Results.BadRequest(new { error = "stage must be between 1 and 6" });

    var schedule = CampusSeed.All
        .Select(c => new CampusSchedule(
            c.Id,
            ScheduleGenerator.OutagesFor(c.Block, stage).Select(OutageText.From).ToList()))
        .ToList();

    return Results.Ok(schedule);
});

// GET /status?stage=4&time=10:30
app.MapGet("/status", (int stage, string time) =>
{
    if (!ScheduleGenerator.IsValidStage(stage))
        return Results.BadRequest(new { error = "stage must be between 1 and 6" });

    var minute = TimeText.Parse(time);
    if (minute is null || minute >= TimeText.DayMinutes)
        return Results.BadRequest(new { error = "time must be HH:mm between 00:00 and 23:59" });

    var statuses = CampusSeed.All
        .Select(c =>
        {
            var outages = ScheduleGenerator.OutagesFor(c.Block, stage);
            var nextChange = ScheduleGenerator.NextChange(outages, minute.Value);
            return new CampusStatus(
                c.Id,
                ScheduleGenerator.IsPowered(outages, minute.Value),
                nextChange is null ? null : TimeText.Format(nextChange.Value));
        })
        .ToList();

    return Results.Ok(statuses);
});

// GET /plan?from=sandton&start=10:00&end=14:00&stage=4
app.MapGet("/plan", (string from, string start, string end, int stage) =>
{
    if (!ScheduleGenerator.IsValidStage(stage))
        return Results.BadRequest(new { error = "stage must be between 1 and 6" });

    var home = CampusSeed.Find(from);
    if (home is null)
        return Results.BadRequest(new { error = $"unknown campus '{from}'" });

    var startMinute = TimeText.Parse(start);
    var endMinute = TimeText.Parse(end);
    if (startMinute is null || endMinute is null || startMinute >= endMinute)
        return Results.BadRequest(new { error = "start and end must be HH:mm with start before end" });

    return Results.Ok(RelocationPlanner.Plan(home, startMinute.Value, endMinute.Value, stage));
});

app.Run();
