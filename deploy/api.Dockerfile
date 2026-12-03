ARG SDK_IMAGE=mcr.microsoft.com/dotnet/sdk:10.0@sha256:cf3f65c82e25016f002204a1940137934f5a368b4fa7084b6b744b08a4832eff
ARG ASPNET_IMAGE=mcr.microsoft.com/dotnet/aspnet:10.0@sha256:446dbac5f41166b69462c29c109999b5bfc893993c4fe112cfe4a25e953272c5
FROM ${SDK_IMAGE} AS build
WORKDIR /src
COPY backend/ backend/
RUN dotnet restore backend/src/Api/Api.csproj --locked-mode
RUN dotnet publish backend/src/Api/Api.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false

FROM ${ASPNET_IMAGE} AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/publish .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Api.dll"]
