export enum TimeSecondFormat {
  Minute = 60,
  Hour = 60 * 60,
  Day = 60 * 60 * 24,
}

export enum TimeMillisecondFormat {
  Second = 1000,
  Minute = 1000 * TimeSecondFormat.Minute,
  Hour = 1000 * TimeSecondFormat.Hour,
  Day = 1000 * TimeSecondFormat.Day,
}
