# ── Build stage ──────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore dependencies first (layer-cache friendly)
COPY api.csproj ./
RUN dotnet restore

# Copy source and publish a self-contained release
COPY . ./
RUN dotnet publish -c Release -o /app/publish

# ── Runtime stage ─────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish .

# Listen on 5080 inside the container
ENV ASPNETCORE_HTTP_PORTS=5080
EXPOSE 5080

ENTRYPOINT ["dotnet", "api.dll"]
