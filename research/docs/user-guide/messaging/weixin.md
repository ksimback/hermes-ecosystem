# Weixin (WeChat)Copy Anchor Link

**Source:** https://hermes-agent.nousresearch.com/docs/user-guide/messaging/weixin

Messaging PlatformsChinese platforms

Hermes connects to [WeChat](https://weixin.qq.com/) (微信) personal accounts through Tencent's **iLink Bot API**. This is not WeCom (Enterprise WeChat); for that, see the [WeCom adapter](/docs/user-guide/messaging/wecom).

The Weixin gateway platform is no longer part of Hermes core. It ships as the official `weixin` plugin in [NousResearch/hermes-official-plugins](https://github.com/NousResearch/hermes-official-plugins/tree/main/weixin), maintained by Nous Research. The plugin repository has the full guide: access policies, media, context tokens and troubleshooting.

## [Install](#install)Copy Anchor Link

Nothing to do: the `weixin` plugin is installed automatically on every Hermes home. To reinstall it (for example after `hermes plugins remove weixin`):

Copy Text

```
hermes plugins install weixin
```

Plugins are installed per agent; use `hermes -p <profile> plugins install weixin` for another agent. Restart the gateway afterwards so it serves the platform.

## [Setup](#setup)Copy Anchor Link

Setup is unchanged. Run `hermes gateway setup`, pick **Weixin**, and scan the QR code with WeChat to log in. The wizard saves the iLink credentials to your `.env`.

Every name stays the same: the `WEIXIN_*` environment variables (`WEIXIN_ACCOUNT_ID`, `WEIXIN_TOKEN`, `WEIXIN_BASE_URL`, `WEIXIN_DM_POLICY`, `WEIXIN_HOME_CHANNEL`, ...), the `platforms.weixin` block in `config.yaml`, the saved accounts under `weixin/accounts/` in your Hermes home, and the `hermes-weixin` toolset.

Upgrading from a release that bundled Weixin

Nothing to do. `hermes update`, or the first start of each agent, installs the plugin from the catalog. Existing credentials, access policies and home channels keep working.

[Edit this page on GitHub](https://github.com/NousResearch/hermes-agent/edit/main/apps/docs/content/en/user-guide/messaging/weixin.md)

[

WeCom Callback (Self-Built App)

Previous Page

](/docs/user-guide/messaging/wecom-callback)[

QQ Bot

Next Page

](/docs/user-guide/messaging/qqbot)
