## [2.50.7](https://github.com/n8n-io/n8n/compare/n8n@2.50.6...n8n@2.50.7) (2026-12-04)


### Bug Fixes

* **core:** Catch throwing non-enumerable cause getters in Error transfer ([#46218](https://github.com/n8n-io/n8n/issues/46218)) ([3ea614a](https://github.com/n8n-io/n8n/commit/3ea614a970ed5549d1fc956bf6e6c0d1ddda822e))
* **core:** Only clear leader key on shutdown if this instance still holds it ([#46044](https://github.com/n8n-io/n8n/issues/46044)) ([e5cf8a1](https://github.com/n8n-io/n8n/commit/e5cf8a1153e346cc62926b65cc481767e1cf98af))
* **core:** Validate the resolved request target before dispatch ([#46080](https://github.com/n8n-io/n8n/issues/46080)) ([ffb5d30](https://github.com/n8n-io/n8n/commit/ffb5d30141858459e6aa2d96068efb3004dacdd6))


### Features

* **core:** Expose the agent service accounts flag to the editor ([#46263](https://github.com/n8n-io/n8n/issues/46263)) ([7ad8662](https://github.com/n8n-io/n8n/commit/7ad8662ed351126edb490369984ab77e2f4293bb))
* **core:** Manage the data redaction enforcement scope with an environment variable ([#46064](https://github.com/n8n-io/n8n/issues/46064)) ([ea1d9ca](https://github.com/n8n-io/n8n/commit/ea1d9ca651f78143be26a69e63e9a88de5d02c55))
* **core:** Pass a host context from an agent run to its tool handlers ([#46264](https://github.com/n8n-io/n8n/issues/46264)) ([7407545](https://github.com/n8n-io/n8n/commit/74075458c8b50ac6f67cb1307ced85187ace74b7))
* **editor:** Make QuickJS the default expression engine of the editor ([#46344](https://github.com/n8n-io/n8n/issues/46344)) ([304ce84](https://github.com/n8n-io/n8n/commit/304ce84ecb6ebc46d30896ab304eb43e8341c243))