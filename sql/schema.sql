-- Digital Applauding database schema for Azure SQL

IF OBJECT_ID('dbo.Applause', 'U') IS NOT NULL DROP TABLE dbo.Applause;
IF OBJECT_ID('dbo.Sessions', 'U') IS NOT NULL DROP TABLE dbo.Sessions;
IF OBJECT_ID('dbo.Events', 'U') IS NOT NULL DROP TABLE dbo.Events;

CREATE TABLE dbo.Events (
    EventId INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL
);

CREATE TABLE dbo.Sessions (
    SessionId INT IDENTITY(1,1) PRIMARY KEY,
    EventId INT NOT NULL FOREIGN KEY REFERENCES dbo.Events(EventId),
    Name NVARCHAR(200) NOT NULL
);

CREATE TABLE dbo.Applause (
    ApplauseId BIGINT IDENTITY(1,1) PRIMARY KEY,
    SessionId INT NOT NULL FOREIGN KEY REFERENCES dbo.Sessions(SessionId),
    Value INT NOT NULL CHECK (Value IN (-5, -1, 1, 5)),
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE INDEX IX_Applause_Session_Time ON dbo.Applause (SessionId, CreatedAt);

-- Sample data so the app works right away
INSERT INTO dbo.Events (Name) VALUES ('Annual Tech Conference 2026'), ('Team Offsite');

INSERT INTO dbo.Sessions (EventId, Name) VALUES
    (1, 'Opening Keynote'),
    (1, 'Building on Azure'),
    (1, 'Closing Panel'),
    (2, 'Strategy Workshop');
