# Образ содержит .NET SDK: judge запускает `dotnet run` для компиляции кода пользователя.
FROM mcr.microsoft.com/dotnet/sdk:10.0

# gcc нужен для C-задач CS50; dotnet SDK — для C#.
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc libc6-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY Judge.csproj ./
RUN dotnet restore
COPY Program.cs ./
RUN dotnet publish -c Release -o /out --no-restore

WORKDIR /out
ENV ASPNETCORE_URLS=http://+:8080
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1
ENV DOTNET_NOLOGO=1
EXPOSE 8080

# Непривилегированный пользователь; /tmp нужен для временных проектов.
RUN useradd --create-home --uid 10001 judge && chown -R judge /out
USER judge

ENTRYPOINT ["dotnet", "Judge.dll"]
