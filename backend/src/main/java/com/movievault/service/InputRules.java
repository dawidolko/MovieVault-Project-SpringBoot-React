package com.movievault.service;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/** The checks of what people type. The pages check too, but anybody can call the API without them.
   SEARCH_LENGTH: Every word of a search becomes a part of the query, so their number has to end somewhere.
   required: The text without spaces around it. Throws when it is empty or longer than allowed.
   searchWords: The words to look for, in small letters: the first six different ones from the first 100
   characters. */
public final class InputRules {

    private static final Pattern EMAIL = Pattern.compile("[^\\s@<>\"]+@[^\\s@<>\"]+\\.[^\\s@<>\"]+");

    static final int SEARCH_LENGTH = 100;
    static final int SEARCH_WORDS = 6;

    private InputRules() {
    }

    public static String required(String field, Object value, int longest) {
        String text = value instanceof String string ? string.strip() : "";
        if (text.isEmpty()) {
            throw new IllegalArgumentException(field + " is required");
        }
        if (text.length() > longest) {
            throw new IllegalArgumentException(field + " can have at most " + longest + " characters");
        }
        return text;
    }

    public static List<String> searchWords(String text) {
        if (text == null) return List.of();
        String start = text.strip();
        start = start.substring(0, Math.min(start.length(), SEARCH_LENGTH)).strip().toLowerCase(Locale.ROOT);
        return start.isEmpty() ? List.of() : Arrays.stream(start.split("\\s+")).distinct().limit(SEARCH_WORDS).toList();
    }

    public static String email(Object value) {
        String email = required("Email", value, 190).toLowerCase();
        if (!EMAIL.matcher(email).matches()) {
            throw new IllegalArgumentException("This is not an email address");
        }
        return email;
    }

    public static int rating(Object value) {
        if (value instanceof Integer rating && rating >= 1 && rating <= 10) {
            return rating;
        }
        throw new IllegalArgumentException("The rating is a whole number from 1 to 10");
    }
}
