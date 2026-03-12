export type RootStackParamList = {
  MainTabs: undefined;
  AddEvent: { eventId?: string; preset?: string };
  EventDetails: { eventId: string };
};

export type TabParamList = {
  Home: undefined;
  Calendar: undefined;
  Completed: undefined;
};
