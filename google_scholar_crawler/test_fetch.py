import unittest
from unittest import mock

import main


def response(status=200, text=""):
    return mock.Mock(status_code=status, text=text, raise_for_status=mock.Mock())


class FetchAuthorTest(unittest.TestCase):
    def check_refusal(self, reply):
        with mock.patch.object(main.requests, "get", return_value=reply) as get, \
             mock.patch.object(main, "fetch_via_scholarly") as scholarly, \
             mock.patch.object(main.time, "sleep") as sleep:
            with self.assertRaises(main.ScholarRefused):
                main.fetch_author("someone")
        self.assertEqual(get.call_count, 1)
        scholarly.assert_not_called()
        sleep.assert_not_called()

    def test_stops_at_once_when_access_is_denied(self):
        self.check_refusal(response(403))
        self.check_refusal(response(429))

    def test_stops_at_once_on_a_captcha(self):
        self.check_refusal(response(text='<div id="gs_captcha_ccl"></div>'))

    def test_falls_back_to_scholarly_on_other_errors(self):
        author = {"citedby": 1, "publications": [], "fetched_via": "html"}

        def fetch_via_html(sid):
            raise ValueError("page changed")

        def fetch_via_scholarly(sid):
            return author

        with mock.patch.object(main, "fetch_via_html", fetch_via_html), \
             mock.patch.object(main, "fetch_via_scholarly", fetch_via_scholarly):
            self.assertEqual(main.fetch_author("someone"), author)


if __name__ == "__main__":
    unittest.main()
