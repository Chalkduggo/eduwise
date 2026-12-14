import unittest

from dailyflow.config import Settings
from dailyflow.steps import drop_cancelled, drop_small, to_inr


class StepTests(unittest.TestCase):
    def test_cancelled_is_dropped(self):
        self.assertIsNone(drop_cancelled({"status": "cancelled"}, Settings()))

    def test_usd_is_converted(self):
        row = to_inr({"amount": "10.00", "currency": "USD"}, Settings())
        self.assertEqual(row["amount_inr"], 840.0)

    def test_small_is_dropped_after_conversion(self):
        self.assertIsNone(drop_small({"amount_inr": 35.0}, Settings()))


if __name__ == "__main__":
    unittest.main()
