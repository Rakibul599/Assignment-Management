# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy project file and restore dependencies
COPY ["AssignmentManagement.csproj", "./"]
RUN dotnet restore "AssignmentManagement.csproj"

# Copy source code and build
COPY . .
RUN dotnet build "AssignmentManagement.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "AssignmentManagement.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# Create wwwroot/uploads directory for file uploads
RUN mkdir -p /app/wwwroot/uploads

# Environment variables
ENV ASPNETCORE_URLS=http://+:5037
ENV ASPNETCORE_ENVIRONMENT=Production

COPY --from=publish /app/publish .

EXPOSE 5037

ENTRYPOINT ["dotnet", "AssignmentManagement.dll"]
