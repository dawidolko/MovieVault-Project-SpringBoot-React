package com.movievault.service;

import java.util.regex.Pattern;

/** The checks of what people type. The pages check too, but anybody can call the API without them. */
public final class InputRules {

    private static final Pattern EMAIL = Pattern.compile("[^\\s@<>\"]+@[^\\s@<>\"]+\\.[^\\s@<>\"]+");

    private InputRules() {
    }

    /** The text without spaces around it. Throws when it is empty or longer than allowed. */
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
