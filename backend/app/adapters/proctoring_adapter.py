"""
Proctoring & Biometric Verification Adapter.
- V1: BrowserCameraConsentV1Adapter (ND 13/2023/ND-CP consent + camera presence signal).
- V2 Ready: Drop-in interface for real-time Face Tracking & Face Recognition providers
  (e.g., MediaPipe / VNPT eKYC / Face Match) without breaking session schema or API contracts.
"""

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Dict, Any, Optional


@dataclass
class ProctoringResult:
    consent_signed: bool
    verified: bool
    score: float
    metadata: Dict[str, Any]


class ProctoringAdapter:
    adapter_name: str = "base"

    def verify_session(
        self,
        consent_signed: bool,
        liveness_passed: bool,
        face_match_score: float,
        camera_available: bool = True,
        device_info: Optional[str] = None,
    ) -> ProctoringResult:
        raise NotImplementedError


class BrowserCameraConsentV1Adapter(ProctoringAdapter):
    adapter_name = "browser_camera_consent_v1"

    def verify_session(
        self,
        consent_signed: bool,
        liveness_passed: bool,
        face_match_score: float,
        camera_available: bool = True,
        device_info: Optional[str] = None,
    ) -> ProctoringResult:
        clamped_score = round(min(1.0, max(0.0, float(face_match_score))), 3) if camera_available else 0.0
        verified = bool(consent_signed and liveness_passed and camera_available)
        metadata = {
            "adapter": self.adapter_name,
            "consent_version": "ND13-2023-v1",
            "camera_available": bool(camera_available),
            "liveness_signal": bool(liveness_passed),
            "device_info": (device_info or "")[:200],
            "verified_at": datetime.now(timezone.utc).isoformat(),
            # Reserved V2 fields for Face Tracking & Face Recognition
            "face_tracking_enabled": False,
            "face_recognition_enabled": False,
            "face_tracking_events": [],
        }
        return ProctoringResult(
            consent_signed=bool(consent_signed),
            verified=verified,
            score=clamped_score,
            metadata=metadata,
        )


def get_proctoring_adapter() -> ProctoringAdapter:
    return BrowserCameraConsentV1Adapter()
