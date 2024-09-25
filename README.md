# Discord Sticker Manager

This will be a extremely simple Discord App that will allow users to save images as stickers to their server.

## Features

### MVP

- Right Click Context Menu on a message that has an image will have an option to "Save to Stickers".
- Command based optin to provide the image URL and specify a name and tags for the sticker

### Long Term Features

- Add stickers from other servers with the bot
  - Store common memes
  - 'Popular stickers' category

## Considerations

- Limiting the max size for stickkers
  - We already have a max file size for Discord, but we don't want our app's servers to be overloaded
- Unified error handling
- Letting the user provide a name and tags for the sticker
- Logging
- Premium features

## Development

We are using the attachment's name as the sticker name, unless it's longer than the max allowed length for a sticker name.
In that event, we generate a random name.
Users are able to change the name and tags of a sticker with editsticker


## Premium Features Planning
- Hard-Limit amount of stickers to be added via the app
- 'Steal' stickers (right click context menu works on other stickers)
- Edit & Delete Stickers ? Maybe set a hard per-month limit
- User Installable app - send stickers to a specified server, use in DMs, etc.
