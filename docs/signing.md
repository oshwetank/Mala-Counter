# One permanent signing key

Android installs an update over an old app only if both carry the same signature. Without a permanent key every CI build is signed differently, so updating means uninstalling, and uninstalling erases the counts.

The key belongs to the owner alone. This repository is public: never commit the key, its password or its base64 text. **If the key is lost, an app installed from an APK can never be updated again.** Keep two copies in private places, with the password.

## Once, on your own computer (needs Java)

`keytool` asks for a password (use a long one) and a name. The name can be read by anyone who has the app, so "Mala Counter" is enough.

```bash
keytool -genkeypair -keystore mala.p12 -storetype PKCS12 -alias mala -keyalg RSA -keysize 4096 -validity 10000
```

Turn it into one line of text:

```bash
base64 < mala.p12 | tr -d '\n' > mala.b64
```

On GitHub, open the repository's Settings, then Secrets and variables, Actions, New repository secret. Add:

| Secret | Value |
|---|---|
| `MALA_KEYSTORE_B64` | the contents of `mala.b64` |
| `MALA_KEYSTORE_PASS` | the password |
| `MALA_KEY_ALIAS` | `mala` |

Then delete `mala.b64`. The next push builds a release APK with this key; the CI log says "Signing with the owner's key".

## The first change of key

A phone that has an older build must uninstall it one last time. **Save a backup in the app first**, then uninstall, install the new APK, and restore the backup. After that, updates install over each other.

## Google Play

Play signs the app for the phones with a key that Google keeps (Play App Signing). The key here is then only the **upload key**: if it is lost, the account owner can ask Google for a new one, and nobody loses the app. CI puts the bundle for Play in the artifact `play` of every run; with the three secrets set it is signed and can be uploaded as it is. An app from Play and an app from a CI APK carry different signatures: whoever changes from one to the other saves a backup first.

### Signing one bundle by hand

The bundle from CI carries a debug signature, which must go first (`zip -d app.aab 'META-INF/*.SF' 'META-INF/*.RSA' META-INF/MANIFEST.MF`). Then, with Java:

```bash
jarsigner -keystore mala-counter-upload-key.p12 -storetype PKCS12 app.aab mala
```
